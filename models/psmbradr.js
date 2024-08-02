// Member Address Information

module.exports = (sequelize, Sequelize) => {
    const psmbradr = sequelize.define(
      "psmbradr",
      {
        psaplref: {
          type: Sequelize.STRING(255),
          allowNull: false,
          // Application Reference
        },
        psmbruid: {
          type: Sequelize.STRING(255),
          // Applicant Member ID
        },
        psadrtyp: {
          type: Sequelize.STRING(10),
          allowNull: false,
          // Address Type (Gencode - ADRTYPE)
        },
        psadrad1: {
          type: Sequelize.STRING(255),
          allowNull: false,
          // Address Line 1
        },
        psadrad2: {
          type: Sequelize.STRING(255),
          // Address Line 2
        },
        psadrad3: {
          type: Sequelize.STRING(255),
          // Address Line 3
        },
        psadrad4: {
          type: Sequelize.STRING(255),
          // Address Line 4
        },
        psadradp: {
          type: Sequelize.STRING(10),
          allowNull: false,
          // Address Postal Code
        },
        psadradc: {
          type: Sequelize.STRING(255),
          allowNull: false,
          // Address City
        },
        psadrads: {
          type: Sequelize.STRING(255),
          allowNull: false,
          // Address State (Gencode - STATE)
        },
        crtuser: {
            type: Sequelize.STRING(255)
            // Creation User
        },
        mntuser: {
            type: Sequelize.STRING(255)
            // Maintenance User
        }
      },
      { freezeTableName: true },
      {
        indexes: [
          {
            unique: true,
            fields: ["psaplref","psadrtyp"],
          },
        ],
      }
    );
  
    return psmbradr;
  };
  