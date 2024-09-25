//  Member Company Information

module.exports = (sequelize, Sequelize) => {
    const psmbrcom = sequelize.define(
      "psmbrcom",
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
        pscomnme: {
          type: Sequelize.STRING(255),
          allowNull: false,
          // Company Name
        },
        pscomad1: {
          type: Sequelize.STRING(255),
          allowNull: false,
          // Company Address Line 1
        },
        pscomad2: {
          type: Sequelize.STRING(255),
          // allowNull: false,
          // Company Address Line 2
        },
        pscomad3: {
          type: Sequelize.STRING(255),
          // allowNull: false,
          // Company Address Line 3
        },
        pscomad4: {
          type: Sequelize.STRING(255),
          // allowNull: false,
          // Company Address Line 4
        },
        pscomadp: {
          type: Sequelize.STRING(10),
          allowNull: false,
          // Company Address Postal Code
        },
        pscomadc: {
          type: Sequelize.STRING(255),
          allowNull: false,
          // Company Address City
        },
        pscomads: {
          type: Sequelize.STRING(255),
          allowNull: false,
          // Company Address State
        },
        pscompos: {
          type: Sequelize.STRING(10),
          allowNull: false,
          // Company Position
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
            fields: ["psaplref"],
          },
        ],
      }
    );
  
    return psmbrcom;
  };
  