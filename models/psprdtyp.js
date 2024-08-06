// Product Type

module.exports = (sequelize, Sequelize) => {
    const psprdtyp = sequelize.define("psprdtyp", {
      pstypcde: {
        type: Sequelize.STRING(25),
        allowNull: false,
        // unique: 'unique_key'
        // Product Type Code
      },
      pstypdsc: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Product Type Description
      },
      pstyplds: {
        type: Sequelize.STRING(255)
        // General Type Code Local Description
      },
      pstypsts: {
        type: Sequelize.STRING(1),
        // allowNull: false,
        defaultValue: 'Y'
        // Product Type STATUS- (YESORNO)
      },
      pstypstd: {
        type: Sequelize.DATE,
        defaultValue: new Date(),
        // Product Type STATUS DATE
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
            fields: ['pstypcde']
          }
        ]
      });
  
    return psprdtyp;
  };
  