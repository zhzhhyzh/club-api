// Notification Delivery File

module.exports = (sequelize, Sequelize) => {
    const psnotdev = sequelize.define("psnotdev", {
        psnotref: {
            type: Sequelize.STRING(50),
            allowNull: false
            // Notification Reference Number
        },
        psnothrf: {
            type: Sequelize.STRING(50),
            defaultValue: ""
            // Notification Header Reference Number
        },
        psnotext: {
            type: Sequelize.STRING(255),
            defaultValue: ""
            // Notification External Reference Number
        },
        psnottyp: {
            type: Sequelize.STRING(3),
            allowNull: false
            // Notification Delivery Type - General Code (NOTDTP, ADH - Adhoc, SCH - Scheduled)
        },
        psnotttl: {
            type: Sequelize.STRING(50),
            allowNull: false
            // Notification Title
        },
        psnotmsg: {
            type: Sequelize.TEXT
            // Notification Message
        },
        psnotobj: {
            type: Sequelize.JSON
            // Notification Message Object
        },
        psnoturl: {
            type: Sequelize.STRING(255),
            defaultValue: ""
            // Notification URL
        },
        psnotchn: {
            type: Sequelize.STRING(5)
            // Notification Channel - General Code (NOTCHNL)
        },
        psnotist: {
            type: Sequelize.STRING(3),
            defaultValue: 'PEN'
            // Notification Delivery Status - General Code (DEVSTS, PEN - Pending, CMP - Delivered, FAL - Failed)
        },
        psnotdat: {
            type: Sequelize.DATE,
            defaultValue: new Date()
            // Notification Creation Date
        },
        psnotdvd: {
            type: Sequelize.DATE
            // Notification Delivery Date
        },
        psnotcmd: {
            type: Sequelize.DATE
            // Notification Completed Date
        },
        psnotrcv: {
            type: Sequelize.STRING(255)
            // Receipient - To
        },
        psnotrcc:{
            type: Sequelize.STRING(255)
            // Receipient - CC
        },
        psnotlng: {
            type: Sequelize.STRING(10),
            // Notification Language (NOTLANG: 1 - English, 2 - BM, 3 - CH)
        },
        psnotcif: {
            type: Sequelize.STRING(100),
            defaultValue: ""
        },
        psnotatt: {
            type: Sequelize.TEXT
            // Notification Attachment
        },
    }, { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['psnotref', 'psnothrf', 'psnotext', 'psnotcif']
                }
            ]
        });

    return psnotdev;
};