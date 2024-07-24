// CAR MODEL

module.exports = (sequelize, Sequelize) => {
    const pscarmdl = sequelize.define("pscarmdl", {
      psmkecde: {
        type: Sequelize.STRING(25),
        allowNull: false,
        // unique: 'unique_key'
        // Car Make Code
      },
      psmdlcde: {
        type: Sequelize.STRING(25),
        allowNull: false,
        // unique: 'unique_key'
        // Car Model Code
      },
      psmdldsc: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Car Model Description
      },
      psmdllds: {
        type: Sequelize.STRING(255)
        // Car Model Local Description
      },
      psmdlsts: {
        type: Sequelize.STRING(1),
        // allowNull: false,
        defaultValue: 'Y'
        // CAR MODEL STATUS- (YESORNO)
      },
      psmdlstd: {
        type: Sequelize.DATE,
        defaultValue: new Date(),
        // CAR MODEL STATUS DATE
      },
      crtuser: {
        type: Sequelize.STRING(25)
        // Creation User
      },
      mntuser: {
        type: Sequelize.STRING(25)
        // Maintenance User
      }
    }, { freezeTableName: true },
      {
        indexes: [
          {
            unique: true,
            fields: ['psmdlcde', 'psmkecde']
          }
        ]
      });
  
    return pscarmdl;
  };
  