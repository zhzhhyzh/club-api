// Notification Delivery File (Scheduled)

module.exports = (sequelize, Sequelize) => {
    const prnotsch = sequelize.define("prnotsch", {
        prnottyp: {
            type: Sequelize.STRING(3),
            allowNull: false
            // Notification Delivery Type - General Code (NOTDTP, ADH - Adhoc, SCH - Scheduled)
        },
        prnotttl: {
            type: Sequelize.STRING(50),
            allowNull: false
            // Notification Title
        },
        prnotmsg: {
            type: Sequelize.TEXT
            // Notification Message
        },
        prnotchn: {
            type: Sequelize.STRING(5)
            // Notification Channel - General Code (NOTCHNL)
        },
        prnotrcv: {
            type: Sequelize.TEXT
            // Receipient - To
        },
        prnotrcc: {
            type: Sequelize.TEXT
            // Receipient - CC
        }
    }, { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['prnotrcv', 'prnottyp']
                }
            ]
        });

    return prnotsch;
};