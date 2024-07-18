// Application Approval Checklist

module.exports = (sequelize, Sequelize) => {
    const psaplckl = sequelize.define(
      "psaplckl",
      {
        psaplref: {
          type: Sequelize.STRING(255),
          allowNull: false,
          // Application Reference
        },
        pschkcde: {
          type: Sequelize.STRING(10),
          allowNull: false,
          // Checklist Code (Gencode - CHKCDE)
        },
        pschksts: {
          type: Sequelize.STRING(10),
          allowNull: false,
          // Checklist Status (Gencode - YESORNO)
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
            fields: ["psaplref","pschkcde"],
          },
        ],
      }
    );
  
    return psaplckl;
  };
  