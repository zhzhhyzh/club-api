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
            // Privilege Local Description
        },
        psprityp: {
            type: Sequelize.STRING(10),
            // Privilege Type ( General Code - PRITYPE )
        },
        pspriefd: {
            type: Sequelize.DATE,
            //Privilege Value 1
        },
        pspriexd: {
            type: Sequelize.DATE,
            //Privilege Value 1
        },
        pspriicn: {
            type: Sequelize.STRING(255),
            allowNull: false,

            // Icon Image On
        },
        pspriicf: {
            type: Sequelize.STRING(255),
            allowNull: false,

            // Icon Image Off
        },
        pspriqty: {
            type: Sequelize.INTEGER,
            allowNull: false,

            // Quantity
        },
        psprifac:{
            type: Sequelize.STRING(10),
            allowNull:false,
            //Facility Access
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