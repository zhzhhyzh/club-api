// Voucher Applicable Items

module.exports = (sequelize, Sequelize) => {
    const psvchitm = sequelize.define("psvchitm", {
        psvchcde: {
            type: Sequelize.STRING(25),
            allowNull: false,
            // Voucher Code
        },
        pscatidn: {
            type: Sequelize.STRING(25),
            allowNull: false
            // Category Item Code
        },
        psitmsts: {
            type: Sequelize.STRING(1),
            defaultValue: 'Y'
            // Applicable Status - YESORNO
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
                    fields: ['psvchcde', 'pscatidn']
                }
            ]
        });

    return psvchitm;
};