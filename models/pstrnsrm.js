// Statement Remarks 

module.exports = (sequelize, Sequelize) => {
    const pstrnsrm = sequelize.define("pstrnsrm", {
        pstrnscd: {
            type: Sequelize.STRING(10),
            allowNull: false,
            // Transaction Code
        },
        psprdcde: {
            type: Sequelize.STRING(10),
            allowNull: false,
            // Product Code
        },
        pssrmdsc: {
            type: Sequelize.TEXT,
            allowNull: false
            // Statement Remarks Description
        },
        pssrmlds: {
            type: Sequelize.TEXT,
            // Statement Remarks Local Description
        },
        pssrmnot: {
            type: Sequelize.STRING(10),
            // Notification Template Code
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
                    fields: [
                        'pstrnscd',
                        'psprdcde'
                    ]
                }
            ]
        });

    return pstrnsrm;
};
