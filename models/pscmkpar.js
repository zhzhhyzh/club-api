// Rewards Checker Maker Parameter
module.exports = (sequelize, Sequelize) => {
    const pscmkpar = sequelize.define("pscmkpar", {
      pscmkcde: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Checker Maker Code
      },
      pscmkdsc: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Checker Maker Description
      },
      pscmklds: {
        type: Sequelize.STRING(255),
        defaultValue: ""
        // Checker Maker Local Description
      },
      pscmkgrp: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // User Group
      },
      pscmkaac:{
        type: Sequelize.TEXT,
        allowNull: false,
        // Approve Action
      },
      pscmkrac:{
        type: Sequelize.TEXT,
        // Reject Action
      },
      pscmkred:{
        type: Sequelize.TEXT,
        // Content URL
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
            fields: [
              'pscmkcde'
            ]
          }
        ]
      });
  
    return pscmkpar;
  };
  