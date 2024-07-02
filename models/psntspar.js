// Notification Subscription Parameter

module.exports = (sequelize, Sequelize) => {
    const psntspar = sequelize.define("psntspar", {
      psnotgrp: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Notification Group Code
      },
      psntsman: {
        type: Sequelize.STRING(1),
        allowNull: false,
        // Mandatory Indicator (YESORNO)
      },
      psntssts: {
        type: Sequelize.STRING(1),
        defaultValue:"Y",
        // Status (YESORNO)
      },
      psntsstd: {
        type: Sequelize.DATE,
        defaultValue: new Date(),
        // Status Date
      },
      psntsaud: {
        type: Sequelize.STRING(5),
        allowNull: false,
        // Audience (MEM - Member, ADM - Admin, ALL - All)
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
        uniqueKeys: {
          unique_key: {
              fields: [
                
              ]
          }
        },
        indexes: [
          {
            unique: true,
            // fields: ['psnotgrp','psntsman']
          }
        ]
      });
  
    return psntspar;
  };