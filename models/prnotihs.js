// Notification File

module.exports = (sequelize, Sequelize) => {
    const prnotihs = sequelize.define("prnotihs", {
        psusrunm: {
            type: Sequelize.STRING(255),
            allowNull: false
            // Username
        },
        psnotttl: {
            type: Sequelize.STRING(50),
            allowNull: false
            // Notification Title
        },
        psnothdr: {
            type: Sequelize.STRING(50)
            // Notification Header 
            //etc: Announcement's Title
        },
        psnotbdy: {
            type: Sequelize.TEXT
            // Notification Body
            //etc: Announcement Message
        },
        psnotpsr: {
            type: Sequelize.STRING(255),
            // Notification Creator
        },
        psnotdat: {
            type: Sequelize.DATE,
            defaultValue: new Date()
            // Notification Received Date
        },
        psnotred: {
            type: Sequelize.STRING(1)
            // Notification Read/Unread
            //General Code(YESORNO)
        },
        psnottyp: {
            type: Sequelize.STRING(5)
            // Notification Type
            //General Code(PNTTYP): ANN-Announcement
        },
        psnotdvt: {
            type: Sequelize.STRING(3)
            //Delivery Type
            //General Code(NOTTYPE)
        },
        psnotsch: {
            type: Sequelize.DATE
            //Scheduled Datetime
        },
        psnotkey: {
            type: Sequelize.STRING(10)
            //Announcement Primary Key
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
                    fields: ['psusrunm']
                }
            ]
        });

    return prnotihs;
};