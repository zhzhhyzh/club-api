// Voucher Code Paramater

module.exports = (sequelize, Sequelize) => {
    const psvchpar = sequelize.define("psvchpar", {
        psvchcde: {
            type: Sequelize.STRING(25),
            allowNull: false,
            unique: 'unique_key'
            // Voucher Code
        },
        psvchdsc: {
            type: Sequelize.STRING(255),
            allowNull: false
            // Voucher Code Description
        },
        psvchlds: {
            type: Sequelize.STRING(255),
            defaultValue: ''
            // Voucher Code Local Description
        },
        psvchtyp: {
            type: Sequelize.STRING(10),
            allowNull: false
            // Voucher Type 
            // VAL - Value, RAT - Percentage
        },
        psvchval: {
            type: Sequelize.STRING(10),
            allowNull: false
            // Voucher Value
        },
        psvcheft: {
            type: Sequelize.STRING(10),
            allowNull: false,
            defaultValue: 'U'
            // Voucher Effective Type 
            // U - Unlimited, M - Month, D - Day, Y - Year
        },
        psvchefv: {
            type: Sequelize.INTEGER,
            defaultValue: 0
            // Voucher Effective Value
            // Pair with psvcheft
            // 1 + M = 1 Month Expired, U Must pair with 0
        },
        psvchsts: {
            type: Sequelize.STRING(25),
            defaultValue: 'Y'
            // Voucher Status
        },
        psvchdlm: {
            type: Sequelize.STRING(25),
            defaultValue: 0
            // Voucher Limit
        },
        psvchrst: {
            type: Sequelize.STRING(25),
            defaultValue: 'U'
            // Voucher Reset Type
            // U - Unlimited, M - Month, D - Day, Y - Year
        },
        psvchrsv: {
            type: Sequelize.STRING(25),
            defaultValue: 0
            // Voucher Reset Value
            // Pair with psvchrst
            // 1 + D = Reset Every 1 Day, U must pair with 0
        },
        psvchimg: {
            type: Sequelize.STRING(255),
            allowNull: false,
            // Voucher Image
        },
        psvchrmk: {
            type: Sequelize.TEXT
            // Terms & Condition
        },
        psvchlrm: {
            type: Sequelize.TEXT
            // Alternative Terms & Condition
        },
        psvchmin: {
            type: Sequelize.DECIMAL(15, 2),
            defaultValue: 0,
            // Voucher Minimum Spending
        },
        psvchclm: {
            type: Sequelize.STRING(1),
            defaultValue: "N"
            // Voucher Claimable
        },
        psvchcsd: {
            type: Sequelize.DATE,
            defaultValue: new Date()
            // Voucher Claimable Start Date
        },
        psvchcrd: {
            type: Sequelize.DATE
            // Voucher Claim Last Reset Date
        },
        psvchced: {
            type: Sequelize.DATE
            // Voucher Claimable End Date
        },
        psvchscl: {
            type: Sequelize.STRING(1),
            defaultValue: "Y"
            // Single Claim Only
        },
        psvchety: {
            type: Sequelize.STRING(1),
            // Voucher Eligible Type ( S - Specific Item, B - Bill Wide )
        },
        psvchevl: {
            type: Sequelize.STRING(25),
            // Voucher Eligible Value
        },
        psvchcvl: {
            type: Sequelize.DECIMAL(15, 2),
            // Voucher Capped Value
        },
        psvchcvp: {
            type: Sequelize.DECIMAL(15, 2),
            defaultValue: 0
            // Voucher Claim Point Required
        },
        crtuser: {
            type: Sequelize.STRING(255)
            // Creation User
        },
        mntuser: {
            type: Sequelize.STRING(255)
            // Maintenance User
        }
    }, { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['psvchcde']
                }
            ]
        });

    return psvchpar;
};