// Announcement Model Table

module.exports = (sequelize, Sequelize) => {
    const pssysvrfh = sequelize.define("pssysvrfh", {
        psvrfreq: {
            type: Sequelize.STRING(50),
            allowNull: false
            // Verification Requestor
        },
        psvrfind: {
            type: Sequelize.STRING(1),
            defaultvalue: "N"
            // Verification Status (YESORNO)
        },
        psotpstd: {
            type: Sequelize.DATE
            // Verification Status Date
        }
    }, { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['psvrfreq']
                }
            ]
        });

    return pssysvrfh;
};