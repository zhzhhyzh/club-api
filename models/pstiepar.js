// Tier Paramater

module.exports = (sequelize, Sequelize) => {
    const pstiepar = sequelize.define("pstiepar", {
        pstiecde: {
            type: Sequelize.STRING(25),
            allowNull: false,
            unique: 'unique_key'
            // Tier Code
        },
        pstiedsc: {
            type: Sequelize.STRING(255),
            allowNull: false
            // Tier Code Description
        },
        pstields: {
            type: Sequelize.STRING(255),
            defaultValue: ''
            // Tier Code Local Description
        },
        pscrdcde: {
            type: Sequelize.STRING(25),
            allowNull: false
            // Tier Card
            // Link to pscrdpar
        },
        pstiesqn: {
            type: Sequelize.INTEGER,
            allowNull: false,
            // Tier Card
            // Link to pscrdpar
        },
        pstieacc: {
            type: Sequelize.DECIMAL(15, 2),
            allowNull: false
            // Tier Accumulate Spending
        },
        pstiests: {
            type: Sequelize.STRING(10),
            allowNull: false,
            defaultValue: 'Y'
            // Tier Status 
            // Y - Yes, N - No
        },
        // pstiepac: {
        //     type: Sequelize.DECIMAL(15, 2),
        //     allowNull: false
        //     // Tier Protection Spending
        // },
        pstiemfc: {
            type: Sequelize.STRING(10),
            defaultValue: 'U'
            // Tier Maintain Frequency Code
        },
        pstiemfv: {
            type: Sequelize.STRING(10),
            defaultValue: 0
            // Tier Maintain Frequency Value
        },
        pstiemra: {
            type: Sequelize.DECIMAL(15, 2),
            allowNull: false
            // Tier Maintain Required Amount
        },
        pstieefc: {
            type: Sequelize.STRING(10),
            defaultValue: 'N'
            // Tier Entitlement Frequency Code
            // U - Unlimited, M - Month, D - Day, Y - Year, N - Not Entitled
        },
        pstieefv: {
            type: Sequelize.STRING(50),
            defaultValue: 0
            // Tier Entitlement Frequency Value
            // Pair with pstieefc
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
                fields: ['psvchcde']
              }
            ]
          });
  
    return pstiepar;
  };