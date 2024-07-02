// Notification Template Message Table

module.exports = (sequelize, Sequelize) => {
    const psnotimg = sequelize.define("psnotimg", {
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
        psmsgttl: {
            type: Sequelize.STRING(250)
            // Notification Title
        },
        psmsgbdy: {
            type: Sequelize.TEXT
            // Notification Message
        },
        psmsgobj: {
            type: Sequelize.JSON
            // Notification Object
        },
        psmsgurl: {
            type: Sequelize.STRING(255),
            defaultValue: ""
            // Notification URL
        },
        psmsgmta: {
            type: Sequelize.JSON
            // Notification Metadata
        },
        psmsgtid: {
            type: Sequelize.STRING(50),
            // Notification Template ID(For Whatsapp use only)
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
                    fields: ['psnotcde', 'psnotchn', 'psmsglng']
                }
            ]
        });

    return psnotimg;
};