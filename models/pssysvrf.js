// Announcement Model Table

module.exports = (sequelize, Sequelize) => {
    const pssysvrf = sequelize.define("pssysvrf", {
        psvrfreq: {
            type: Sequelize.STRING(50),
            allowNull: false
            // Verification Requestor
        },
        psvrfind: {
            type: Sequelize.STRING(1),
            defaultValue: "N"
            // Verification Status (YESORNO)
        },
        psotpstd: {
            type: Sequelize.DATE
            // Verification Status Date
        },
        psotpref: {
            type: Sequelize.STRING(100),
            defaultValue: ""
            // Verified Reference
        },
        psotptyp: {
            type: Sequelize.STRING(10),
            defaultValue: "REG"
            // Verification Type (VERTYPE: REG - Registration, VER - Verification)
        }
    }, { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['psvrfreq', 'psotpref']
                }
            ]
        });

    return pssysvrf;
};