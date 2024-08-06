// Product Category

module.exports = (sequelize, Sequelize) => {
    const psprdcat = sequelize.define("psprdcat", {
      pstypcde: {
        type: Sequelize.STRING(25),
        allowNull: false,
        // unique: 'unique_key'
        // Product Type Code
      },
      pscatcde: {
        type: Sequelize.STRING(25),
        allowNull: false,
        // unique: 'unique_key'
        // Product Category Code
      },
      pscatdsc: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Product Category Description
      },
      pscatlds: {
        type: Sequelize.STRING(255)
        // Product Category Local Description
      },
      pscatsts: {
        type: Sequelize.STRING(1),
        // allowNull: false,
        defaultValue: 'Y'
        // Product Category STATUS- (YESORNO)
      },
      pscatstd: {
        type: Sequelize.DATE,
        defaultValue: new Date(),
        // Product Category STATUS DATE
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
            fields: ['pscatcde', 'pstypcde']
          }
        ]
      });
  
    return psprdcat;
  };
  