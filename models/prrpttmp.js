// Report Template

module.exports = (sequelize, Sequelize) => {
    const prrpttmp = sequelize.define("prrpttmp", {
        prrptcde: {
            type: Sequelize.STRING(10),
            allowNull: false
            // Report Template Code
        },
        prrptttl: {
            type: Sequelize.STRING(250)
            // Report Template Title
        },
        prrptscd: {
            type: Sequelize.TEXT
            // Report Template Source Code
        },
        prrpttyp:{
            type: Sequelize.STRING(25)
            // Report Template Type ( General Code - RPTTYPE )
        },
        prrptsts: {
            type: Sequelize.STRING(1),
            defaultValue: 'Y'
            // Report Template Status
        },
        crtuser: {
            type: Sequelize.STRING(25)
            // Creation User
        },
        mntuser: {
            type: Sequelize.STRING(25)
            // Maintenance User
        }
    }, { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['prnotcde', 'prnotchn']
                }
            ]
        });

    return prrpttmp;
};