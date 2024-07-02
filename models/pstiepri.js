// Tier Privileges Parameter

module.exports = (sequelize, Sequelize) => {
    const pstiepar = sequelize.define("pstiepri", {
        pstiecde: {
            type: Sequelize.STRING(25),
            allowNull: false,
            // Tier Code
            // Link to pstiepar
        },
        pspricde: {
            type: Sequelize.STRING(255),
            allowNull: false
            // Privilege Code
        },
        pspridsc: {
            type: Sequelize.STRING(255),
            allowNull: false,
            // Privilege Description
        },
        psprilds: {
            type: Sequelize.STRING(255),
            defaultValue: ""
            // Privilege Local Description
        },
        psprityp: {
            type: Sequelize.STRING(1),
            allowNull: false,
            defaultValue: 'D',
            // Privilege Type ( General Code - PRITYPE )
        },
        psprivl1: {
            type: Sequelize.STRING(255),
            allowNull: false,
            //Privilege Value 1
        },
        psprivl2: {
            type: Sequelize.STRING(255),
            // Privilege Value 2
        },
        psprivl3: {
            type: Sequelize.STRING(255),
            // Privilege Value 3
        },
        psprivl4: {
            type: Sequelize.STRING(255),
            // Privilege Value 4
        },
        psprivl5: {
            type: Sequelize.STRING(255),
            // Privilege Value 5
        },
        psprists: {
            type: Sequelize.STRING(1),
            defaultValue: 'Y'
            // Privilege Status ( General Code - YESORNO, Y - Yes, N - No)
        },
        psprirtp: {
            type: Sequelize.STRING(10),
            defaultValue: ""
            // Privilege Reward Type ( General Code - RETYPE: E - Earning, D - Deals, B - Birthday, M - Exclusive Merchandize )
        },
        pspriicn: {
            type: Sequelize.STRING,
            defaultValue: ""
            // Privilege Reward Icon - Unlocked
        },
        pspriic2: {
            type: Sequelize.STRING,
            defaultValue: ""
            // Privilege Reward Icon - Locked
        },
        pspritrm: {
            type: Sequelize.TEXT
            // Privilege Terms
        },
        pspriltr: {
            type: Sequelize.TEXT
            // Privilege Alternative Terms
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
                    fields: ['pstiecde', 'pspricde']
                }
            ]
        });

    return pstiepar;
};