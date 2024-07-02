// Notification Template Metadata

module.exports = (sequelize, Sequelize) => {
    const prnotmda = sequelize.define("prnotmda", {
        prnotfie: {
            type: Sequelize.STRING(10),
            allowNull: false,
            unique: true
            // Metadata Field
        },
        prnotfil: {
            type: Sequelize.STRING(8),
            allowNull: false
            // Metadata File
        },
        prnotfds: {
            type: Sequelize.STRING(50),
            defaultValue: ''
            // Metadata File Description
        },
        prnotdsp: {
            type: Sequelize.STRING(40),
            allowNull: false
            // Metadata Field Display Name
        },
        prnotdlm: {
            type: Sequelize.STRING(3),
            allowNull: false
            // Metadata Field Delimiter
        },
        prnotist: {
            type: Sequelize.STRING(1),
            defaultValue: 'Y'
            // Metadata Field Status - YESORNO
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
                    fields: ['prnotfie']
                }
            ]
        });

    return prnotmda;
};