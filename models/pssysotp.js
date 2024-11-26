// System OTP File (Log)

module.exports = (sequelize, Sequelize) => {
    const pssysotp = sequelize.define("pssysotp", {
        psotpreq: {
            type: Sequelize.STRING(50),
            allowNull: false
            // OTP Requestor
        },
        psotpkey: {
            type: Sequelize.STRING(10),
            allowNull: false
            // OTP Code
        },
        psotpsts: {
            type: Sequelize.STRING(1),
            defaultValue: "N"
            // OTP Status (YESORNO)
        },
        psotprip: {
            type: Sequelize.STRING(255),
            defaultValue: ''
            // OTP Requestor IP
        },
        psotpstd: {
            type: Sequelize.DATE
            // OTP Status Date
        },
        psotpref: {
            type: Sequelize.STRING(100),
            defaultValue: ""
            // Verified Reference
        },
        psotpsid: {
            type: Sequelize.STRING(1),
            defaultValue: "N",
            // Notification Sent?
        },
        psotpvld: {
            type: Sequelize.STRING(1),
            defaultValue: 'Y'
            // OTP Valid?
        }
    }, { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['psotpreq', 'psotpref']
                }
            ]
        });

    return pssysotp;
};