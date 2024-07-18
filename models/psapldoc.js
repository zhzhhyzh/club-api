// Application Documents

module.exports = (sequelize, Sequelize) => {
    const psapldoc = sequelize.define(
      "psapldoc",
      {
        psaplref: {
          type: Sequelize.STRING(255),
          allowNull: false,
          // Application Reference
        },
        psdocnme: {
          type: Sequelize.STRING(255),
          // Applicant Member ID
        },
        psdocdsc: {
          type: Sequelize.STRING(10),
          allowNull: false,
          // Company Name
        },
        psdoctyp: {
          type: Sequelize.STRING(255),
          allowNull: false,
          // Company Address Line 1
        },
        psdocsqn: {
          type: Sequelize.STRING(10),
          allowNull: false,
          // Company Address Line 2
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
            fields: ["psaplref","psdocnme"],
          },
        ],
      }
    );
  
    return psapldoc;
  };
  