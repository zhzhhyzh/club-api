// Notification Delivery Header File

module.exports = (sequelize, Sequelize) => {
    const psnotdvh = sequelize.define("psnotdvh", {
        psnothrf: {
            type: Sequelize.STRING(50),
            allowNull: false
            // Notification Reference Number
        },
        psnotcde: {
            type: Sequelize.STRING(50),
            defaultValue: ""
            // Notification Template Code
        },
        psnotchn: {
            type: Sequelize.STRING(10),
            allowNull: false
            // Notification Channel
        },
        psnotcat: {
            type: Sequelize.STRING(10),
            // Notification Category (NOTCATG)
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
        psnotext: {
            type: Sequelize.STRING(255),
            defaultValue: ""
            // Notification External Reference
        },
        psnotscn: {
            type: Sequelize.INTEGER,
            defaultValue: 0
            // Notification Success Count
        },
        psnotfcn: {
            type: Sequelize.INTEGER,
            defaultValue: 0
            // Notification Failed Count
        },
        psnotpic: {
            type: Sequelize.STRING(50),
            defaultValue: ""
            // Notification Trigger PIC
        },
        psnotsrf: {
            type: Sequelize.STRING(100),
            defaultValue: ""
            // Schedule Reference
        },
        pssegcde: {
            type: Sequelize.STRING(25),
            // Segment Code
        },
        psmsptyp: {
            type: Sequelize.STRING(10),
            // Push Notification Type (MBRNTP: ACTVTY - Activity, ACTION - Action)
        },
        pskeybdy: {
            type: Sequelize.JSON,
            // Push Notification Extra Data
        },
        psmspstp: {
            type: Sequelize.STRING(10),
            defaultValue: "",
            // Push Notification Sub Type (MBRNSTP: MDAUT - Main Driver Authorization, QUOT - Quotation)
        },
    }, { freezeTableName: true },
        {
            indexes: [
                {
                    unique: true,
                    fields: ['psnotref', 'psnotprf', 'psnotcif']
                }
            ]
        });

    return psnotdvh;
};