// i2go Policy File

module.exports = (sequelize, Sequelize) => {
  const igpolmas = sequelize.define(
    "igpolmas",
    {
      igpluuid: {
        type: Sequelize.STRING(50),
        allowNull: false,
        // Policy UUID (i2go Policy UUID)
      },
      igplpono: {
        type: Sequelize.STRING(20),
        allowNull: false,
        // Policy No
      },
      igplsdte: {
        type: Sequelize.DATE,
        allowNull: false,
        // Policy Start Date
      },
      igpledte: {
        type: Sequelize.DATE,
        allowNull: false,
        // Policy End Date
      },
      igplstas: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Policy Status
      },
      igplresn: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Policy Reason
      },
      igplnpdd: {
        type: Sequelize.DATE,
        // Next Payment Due Date
      },
      igplpcid: {
        type: Sequelize.STRING(50),
        //allowNull: false,
        // Purchaser ID
      },
      igplpoid: {
        type: Sequelize.STRING(50),
        allowNull: false,
        // Policy Owner ID
      },
      igplmdid: {
        type: Sequelize.STRING(50),
        // Main Driver ID
      },
      crtuser: {
        type: Sequelize.STRING(255),
        // Creation User
      },
      mntuser: {
        type: Sequelize.STRING(255),
        // Maintenance User
      },
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["igpluuid"],
        },
      ],
    }
  );

  return igpolmas;
};
