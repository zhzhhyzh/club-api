// Checker Maker Request

module.exports = (sequelize, Sequelize) => {
    const pscmkrqt = sequelize.define("pscmkrqt", {
        psrqtrfn: {
            type: Sequelize.STRING(255),
            // allowNull: false
            // Request Reference
        },
        pscmkcde: {
            type: Sequelize.STRING(10),
            allowNull: false
           // Request Type Code
        },
        psrqtmkr: {
            type: Sequelize.STRING(255),
            allowNull: false
            // Maker Username
        },
        psrqtmkd: {
            type: Sequelize.DATE,
            defaultValue: new Date()
            // Request Make Date
        },
        psrqtsts: {
            type: Sequelize.STRING(10),
            defaultValue: "PEN"
            // Request Status (Gencode - APRV)
        },
        psrqtstd: {
            type: Sequelize.DATE,
            defaultValue: new Date()
            // Request Status Date
        },
        psrqtckr: {
            type: Sequelize.STRING(255),
            // Checker Username
        },
        psrqtrmk: {
            type: Sequelize.TEXT,
            // Checker Remarks
        },
        psrqtbdy: {
            type: Sequelize.JSON,
            // Request Body
        },
        psrqtkey: {
            type: Sequelize.JSON,
            // Request Key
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
                    fields: ['psrqtrfn']
                }
            ]
        });

    return pscmkrqt;
};