// Member Spouse Information

module.exports = (sequelize, Sequelize) => {
    const psmbrspo = sequelize.define(
      "psmbrspo",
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
        pssposal: {
          type: Sequelize.STRING(10),
          // allowNull: false,
          // Spouse Salutation ( Gencode - SALUTATION )
        },
        pssponme: {
          type: Sequelize.STRING(255),
          // allowNull: false,
          // Spouse Name
        },
        psspoidt: {
          type: Sequelize.STRING(10),
          // allowNull: false,
          // Spouse ID Type ( Gencode - IDTYPE )
        },
        psspoidn: {
          type: Sequelize.STRING(255),
          // allowNull: false,
          // Spouse ID Number
        },
        psspodob: {
          type: Sequelize.STRING(10),
          // allowNull: false,
          // Spouse DOB
        },
        pssponat: {
          type: Sequelize.STRING(10),
          // allowNull: false,
          // Spouse Nationality ( Gencode - COUNTRY )
        },
        psspoeml: {
          type: Sequelize.STRING(255),
          // allowNull: false,
          // Spouse Email Address
        },
        psspophn: {
          type: Sequelize.STRING(255),
          // allowNull: false,
          // Spouse Phone Number
        },
        psspogen: {
          type: Sequelize.STRING(10),
          // allowNull: false,
          // Spouse Phone Number
        },
        psspopic: {
          type: Sequelize.STRING(255),
          allowNull: false,
          // Spouse Profile Picture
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
  
    return psmbrspo;
  };
  