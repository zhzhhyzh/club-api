// Notification Template Message Attachment Table

module.exports = (sequelize, Sequelize) => {
    const psnotatt = sequelize.define("psnotatt", {
        psnotcde: {
            type: Sequelize.STRING(10),
            allowNull: false
            // Notification Code
        },
        psnotchn: {
            type: Sequelize.STRING(10),
            allowNull: false
            // Notification Channel (NOTCHNL)
        },
        psmsglng: {
            type: Sequelize.STRING(10),
            allowNull: false
            // Notification Language (NOTLANG: 1 - English, 2 - BM, 3 - CH)
        },
        psmsgatt: {
            type: Sequelize.STRING(100)
            // Notification Attachment
        }
    }, { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['psnotcde', 'psnotchn', 'psmsglng', 'psmsgatt']
                }
            ]
        });

    return psnotatt;
};