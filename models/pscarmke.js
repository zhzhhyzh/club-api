// CAR MAKE

module.exports = (sequelize, Sequelize) => {
    const pscarmke = sequelize.define("pscarmke", {
      psmkecde: {
        type: Sequelize.STRING(25),
        allowNull: false,
        // unique: 'unique_key'
        // Car Make Code
      },
      psmkedsc: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Car MAke Description
      },
      psmkelds: {
        type: Sequelize.STRING(255)
        // General Type Code Local Description
      },
      psmkests: {
        type: Sequelize.STRING(1),
        // allowNull: false,
        defaultValue: 'Y'
        // CAR MAKE STATUS- (YESORNO)
      },
      psmkestd: {
        type: Sequelize.DATE,
        defaultValue: new Date(),
        // CAR MAKE STATUS DATE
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
            fields: ['psmkecde']
          }
        ]
      });
  
    return pscarmke;
  };
  