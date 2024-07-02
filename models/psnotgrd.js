// Notification Group Data

module.exports = (sequelize, Sequelize) => {
    const psnotgrd = sequelize.define("psnotgrd", {
      psnotgrp: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Notification Group Code
      },
      psnotcde: {
        type: Sequelize.STRING(10),
        allowNull: false,
        unique: 'unique_key',

        // Notification Data Code
      },
      psngddsc: {
        type: Sequelize.STRING(50),
        allowNull: false,
        // Data Description
      },
      psnotchn: {
        type: Sequelize.STRING(50),
        allowNull: false,
        // Notification Channel
      },
      psgrdsts: {
        type: Sequelize.STRING(1),
        defaultValue:"Y",
        // Status (YESORNO)
      },
      psgrdstd: {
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
                  'psnotcde'
              ]
          }
        },
        indexes: [
          {
            unique: true,
            fields: ['psnotcde']
          }
        ]
      });
  
    return psnotgrd;
  };