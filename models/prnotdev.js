// Notification Delivery File

module.exports = (sequelize, Sequelize) => {
    const prnotdev = sequelize.define("prnotdev", {
        prnotref: {
            type: Sequelize.STRING(50),
            allowNull: false
            // Notification Reference Number
        },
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
        prnotist: {
            type: Sequelize.STRING(3),
            defaultValue: 'PEN'
            // Notification Delivery Status - General Code (DEVSTS, PEN - Pending, CMP - Delivered, FAL - Failed)
        },
        prnotdat: {
            type: Sequelize.DATE,
            defaultValue: new Date()
            // Notification Creation Date
        },
        prnotdvd: {
            type: Sequelize.DATE
            // Notification Delivery Date
        },
        prnotcmd: {
            type: Sequelize.DATE
            // Notification Completed Date
        },
        prnotaud: {
            type: Sequelize.STRING(3)
            // Notification Audience - General Code (USRTYP, ADM - Admin, MBR - Member)
        },
        prnotrcv: {
            type: Sequelize.TEXT
            // Receipient - To
        },
        prnotrcc: {
            type: Sequelize.TEXT
            // Receipient - CC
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
                    fields: ['prnotref', 'prnottyp']
                }
            ]
        });

    return prnotdev;
};