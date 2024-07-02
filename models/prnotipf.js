// Notification Template Table

module.exports = (sequelize, Sequelize) => {
    const prnotipf = sequelize.define("prnotipf", {
        prnotcde: {
            type: Sequelize.STRING(10),
            unique: true,
            allowNull: false
            // Notification Code
        },
        prnotdsc: {
            type: Sequelize.STRING(100),
            allowNull: false
            // Notification Code
        },
        prnotist: {
            type: Sequelize.STRING(1),
            defaultValue: 'A'
            // Notification Status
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
            uniqueKeys: {
                unique_key: {
                    fields: [
                        'prnotcde'
                    ]
                }
            }
        },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['prnotcde']
                }
            ]
        });

    return prnotipf;
};