// User Web Push Subscription
module.exports = (sequelize, Sequelize) => {
    const psusrscb = sequelize.define("psusrscb", {
        psusrunm: {
            type: Sequelize.STRING(255),
            allowNull: false
            // Username
        },
        endpoint: {
            type: Sequelize.TEXT,
            allowNull: false
            // End Point
        },
        expirationTime: {
            type: Sequelize.BIGINT,
            // Expiration Time
        },
        auth_key: {
            type: Sequelize.STRING
            // Read Date
        },
        auth_p256dh:{
            type: Sequelize.STRING
        }
    }, { freezeTableName: true },
        {
            indexes: [
                {
                    fields: ['psusrunm']
                }
            ]
        });

    return psusrscb;
};