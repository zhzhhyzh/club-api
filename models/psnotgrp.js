// Notification Group

module.exports = (sequelize, Sequelize) => {
    const psnotgrp = sequelize.define("psnotgrp", {
      psngpcde: {
        type: Sequelize.STRING(10),
        allowNull: false,
        unique: 'unique_key'
        // Notification Group Code
      },
      psngpdsc: {
        type: Sequelize.STRING(50),
        allowNull: false
        // Notification Group Description
      },
      psngplds: {
        type: Sequelize.STRING(50)
        // Notification Group Local Description
      },
      psngpsts: {
        type: Sequelize.STRING(1),
        defaultValue:"Y",
        // Status (YESORNO)
      },
      psngpstd: {
        type: Sequelize.DATE,
        defaultValue: new Date(),
        // Status Date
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
                  'psngpcde'
              ]
          }
        },
        indexes: [
          {
            unique: true,
            fields: ['psngpcde']
          }
        ]
      });
  
    return psnotgrp;
  };