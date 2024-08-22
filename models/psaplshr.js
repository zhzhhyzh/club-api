// Application Shared List

module.exports = (sequelize, Sequelize) => {
    const psaplshr = sequelize.define(
      "psaplshr",
      {
        psaplcrf: {
          type: Sequelize.STRING(50),
          allowNull: false,
          // Applicant Reference
        },
        psentuid: {
          type: Sequelize.STRING(3),
          allowNull: false,
          // Entity ID
        },
        psusruid: {
          type: Sequelize.STRING(10),
          allowNull: false,
          // User ID
        },
        psshrper: {
          type: Sequelize.DECIMAL(5,5),
          allowNull: false,
          // Shared Percentage
        },
        psaccshl: {
          type: Sequelize.STRING(10),
          defaultValue:"N",
          // Shared Loan (General Code - SYNDLOAN, N - NA, L - Lead, J - Joined)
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
            fields: ["psaplcrf","psentuid","psusruid"],
          },
        ],
      }
    );
  
    return psaplshr;
  };
  