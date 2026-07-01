const ExpressError = require("../../utils/express_error");
const { User, OtpVerification, Store, StoreBankDetails, StoreFile } = require("../../models");
const { generateToken, responseHandler, getHashedValue } = require("../../utils/helper");
const slugify = require("slugify");
const { createAndSendOtp } = require("../../services/auth_service");

/**
 * Step 1: Seller signup (business info registration)
 */
const sellerSignup = async (req, res, next) => {
    const {
        full_name,
        email,
        phone,
        password,
        store_name,
        business_name,
        business_type,
        gst_number,
        pan_number,
    } = req.body;

    const existingEmail = await User.findOne({
        where: { email },
    });

    if (existingEmail) {
        return next(new ExpressError("Email already registered", 409));
    }

    const existingPhone = await User.findOne({
        where: { phone },
    });

    if (existingPhone) {
        return next(new ExpressError("Phone number already registered", 409));
    }

    const existingStore = await Store.findOne({
        where: { store_name },
    });

    if (existingStore) {
        return next(new ExpressError("Store name already exists", 409));
    }

    const existingPan = await Store.findOne({
        where: { pan_number },
    });

    if (existingPan) {
        return next(new ExpressError("PAN number is already registered", 409));
    }

    if (gst_number) {
        const existingGst = await Store.findOne({
            where: { gst_number },
        });

        if (existingGst) {
            return next(new ExpressError("GST number is already registered", 409));
        }
    }

    const hashedPassword = await getHashedValue(password);

    const seller = await User.create({
        full_name,
        email,
        phone,
        password: hashedPassword,
        role: "seller",
        is_verified: false,
        status: "active", // Default valid enum value for User status
        onboarding_step: 1,
    });

    const store_slug = slugify(store_name, { lower: true, strict: true });

    await Store.create({
        user_id: seller.id,
        store_name,
        store_slug,
        business_name,
        business_type,
        gst_number,
        pan_number,
        status: "pending",
    });

    await createAndSendOtp({
        user: seller,
        type: "email_verification",
    });

    const token = generateToken(
        seller.id,
        seller.role,
        seller.email
    );

    return responseHandler(
        res,
        201,
        true,
        "OTP sent successfully to your email.",
        {
            token,
            role: seller.role,
            step: seller.onboarding_step,
        }
    );
};

/**
 * Step 2: Store Details setup
 */
const storeDetails = async (req, res, next) => {
    const {
        store_description,
        description,
        business_category,
        store_support_email,
        store_support_phone,
        business_website,
    } = req.body;

    const user_id = req.user.userId;

    // Verify step progression: must have completed step 1 (verified email, which sets onboarding_step to 2)
    const user = await User.findByPk(user_id);
    if (!user) {
        return next(new ExpressError("User not found", 404));
    }

    if (user.onboarding_step < 1) {
        return next(new ExpressError("Please complete step 1 (email verification) first.", 400));
    }

    const store = await Store.findOne({
        where: { user_id },
    });

    if (!store) {
        return next(new ExpressError("Store not found", 404));
    }

    let logoUrl = store.logo;
    let bannerUrl = store.banner;

    if (req.files) {
        if (req.files['storeLogo']) {
            logoUrl = `/uploads/${req.files['storeLogo'][0].filename}`;

            // Check if logo record already exists in StoreFiles, update or create
            const existingLogo = await StoreFile.findOne({
                where: { store_id: store.id, file_type: 'logo' }
            });
            if (existingLogo) {
                await existingLogo.update({ file_url: logoUrl, status: 'pending' });
            } else {
                await StoreFile.create({
                    store_id: store.id,
                    file_type: 'logo',
                    file_url: logoUrl,
                    status: 'pending'
                });
            }
        }

        if (req.files['storeBanner']) {
            bannerUrl = `/uploads/${req.files['storeBanner'][0].filename}`;

            // Check if banner record already exists in StoreFiles, update or create
            const existingBanner = await StoreFile.findOne({
                where: { store_id: store.id, file_type: 'banner' }
            });
            if (existingBanner) {
                await existingBanner.update({ file_url: bannerUrl, status: 'pending' });
            } else {
                await StoreFile.create({
                    store_id: store.id,
                    file_type: 'banner',
                    file_url: bannerUrl,
                    status: 'pending'
                });
            }
        }
    }

    const finalDescription = store_description || description || "";

    await store.update({
        logo: logoUrl,
        banner: bannerUrl,
        description: finalDescription,
        store_description: finalDescription,
        business_category,
        store_support_email,
        store_support_phone,
        business_website,
    });

    // Update user onboarding step to 2
    await user.update({ onboarding_step: 2 });

    return responseHandler(
        res,
        200,
        true,
        "Store details updated successfully (Step 2 completed).",
        {
            logo: logoUrl,
            banner: bannerUrl,
            store_description: finalDescription,
            business_category,
            store_support_email,
            store_support_phone,
            business_website,
            step: 2,
        }
    );
};

/**
 * Step 3: Bank details & verification documents
 */
const bankDetailAndFileController = async (req, res, next) => {
    const {
        account_holder_name,
        bank_name,
        account_number,
        ifsc_code,
        branch_name,
    } = req.body;

    const user_id = req.user.userId;

    // Verify step progression: must have completed step 2 (store details, which sets onboarding_step to 3)
    const user = await User.findByPk(user_id);
    if (!user) {
        return next(new ExpressError("User not found", 404));
    }

    if (user.onboarding_step < 2) {
        return next(new ExpressError("Please complete step 2 (store details) first.", 400));
    }

    const store = await Store.findOne({
        where: { user_id },
    });

    if (!store) {
        return next(new ExpressError("Store not found", 404));
    }

    // Default branch_name to "Main Branch" if not provided because it's required in model
    const finalBranchName = branch_name || "Main Branch";

    // Create or update bank details
    const existingBankDetails = await StoreBankDetails.findOne({
        where: { store_id: store.id }
    });

    if (existingBankDetails) {
        await existingBankDetails.update({
            account_holder_name,
            bank_name,
            account_number,
            ifsc_code,
            branch_name: finalBranchName,
            status: 'pending',
        });
    } else {
        await StoreBankDetails.create({
            store_id: store.id,
            account_holder_name,
            bank_name,
            account_number,
            ifsc_code,
            branch_name: finalBranchName,
            status: 'pending',
        });
    }

    // Process uploaded documents
    if (req.files) {
        const fileMappings = [
            { field: 'panCardDoc', type: 'pan_card' },
            { field: 'gstCertDoc', type: 'gst_certificate' },
            { field: 'businessRegDoc', type: 'business_certificate' },
            { field: 'identityProofDoc', type: 'aadhar_card' },
        ];

        for (const mapping of fileMappings) {
            if (req.files[mapping.field]) {
                const file = req.files[mapping.field][0];
                const fileUrl = `/uploads/${file.filename}`;

                // Check if file of this type already exists, if so update it, else create
                const existingFile = await StoreFile.findOne({
                    where: {
                        store_id: store.id,
                        file_type: mapping.type,
                    }
                });

                if (existingFile) {
                    await existingFile.update({
                        file_url: fileUrl,
                        status: 'pending',
                        remarks: null
                    });
                } else {
                    await StoreFile.create({
                        store_id: store.id,
                        file_type: mapping.type,
                        file_url: fileUrl,
                        status: 'pending',
                    });
                }
            }
        }
    }

    // Update user onboarding step to 3 (onboarding completed)
    await user.update({ onboarding_step: 3 });

    // Keep store status as pending for admin approval
    await store.update({ status: 'pending' });

    return responseHandler(
        res,
        200,
        true,
        "Bank details and registration documents uploaded successfully (Step 3 completed).",
        {
            account_holder_name,
            bank_name,
            account_number,
            ifsc_code,
            branch_name: finalBranchName,
            step: 3,
        }
    );
};

module.exports = {
    sellerSignup,
    storeDetails,
    bankDetailAndFileController,
};