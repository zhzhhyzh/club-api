// Notification Template Message Table

module.exports = (sequelize, Sequelize) => {
    const psnotsch = sequelize.define("psnotsch", {
        psnotcde: {
            type: Sequelize.STRING(10),
            defaultValue: ""
            // Notification Code
        },
        psnotsrf: {
            type: Sequelize.STRING(100),
            defaultValue: ""
            // Schedule Reference
        },
        psnotchn: {
            type: Sequelize.STRING(10),
            allowNull: false
            // Notification Channel (NOTCHN)
        },
        psnotcat: {
            type: Sequelize.STRING(10),
            // Notification Category (NOTCATG)
        },
        psschstd: {
            type: Sequelize.DATE,
            allowNull: false
            // Scheduled Start Date
        },
        psschfrq: {
            type: Sequelize.STRING(10),
            defaultValue: ""
            // Scheduled Delivery Frequency Code (FREQ: M - Month, Y - Year)
        },
        psschfrv: {
            type: Sequelize.STRING(15),
            defaultValue: ""
            // Scheduled Delivery Frequency Value
        },
        psschndt: {
            type: Sequelize.DATE,
            // Next Scheduled Start Date
        },
        psschexp: {
            type: Sequelize.DATE,
            // Next Scheduled Expiry Date    
        },
        psschsts: {
            type: Sequelize.STRING(1),
            defaultValue: 'Y'
            // Scheduled Status (YESORNO)
        },
        psschsdt: {
            type: Sequelize.DATE
            // Scheduled Status Date
        },
        psschlst: {
            type: Sequelize.DATE
            // Notification Last Sent Date
        },
        psschind: {
            type: Sequelize.STRING(1),
            defaultValue: 'S'
            // Scheduled Status (SCHSTS: S - Scheduled, C - Sent, E - Error)
        },
        psschlsr: {
            type: Sequelize.STRING(100),
            defaultValue: ""
            // Last Sent Reference Number
        },
        psnotrcv: {
            type: Sequelize.STRING(255)
            // Receipient - To
        },
        pssegcde: {
            type: Sequelize.STRING(25),
            // Segment Code
        },
        psmsgttl: {
            type: Sequelize.STRING(250),
            defaultValue: ""
            // Notification Title
        },
        psmsgbdy: {
            type: Sequelize.TEXT,
            defaultValue: ""
            // Notification Body
        },
        psmsgobj: {
            type: Sequelize.JSON
            // Notification Message Object
        },
        psmsgurl: {
            type: Sequelize.STRING(255),
            defaultValue: ""
            // Notification URL
        },
        psmsgatt: {
            type: Sequelize.TEXT
            // Notification Attachment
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
        psrcvdst: {
            type: Sequelize.BOOLEAN,
            defaultValue: false
            // Distinct Recipient flag 
        },
        psmsgtid: {
            type: Sequelize.STRING(50),
            // Notification Template ID(For Whatsapp use only)
        },
        pswtftyp: {
            type: Sequelize.STRING(10),
            // Weather Forecast Type (MORNING, AFTERNOON, NIGHT)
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
                    fields: ['psnotcde', 'psnotsrf', 'psnotchn']
                }
            ]
        });

    return psnotsch;
};