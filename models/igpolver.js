// i2go Policy Version File

module.exports = (sequelize, Sequelize) => {
  const igpolver = sequelize.define(
    "igpolver",
    {
      igpluuid: {
        type: Sequelize.STRING(50),
        allowNull: false,
        // Policy UUID (i2go Policy UUID)
      },
      igpovrid: {
        type: Sequelize.STRING(50),
        allowNull: false,
        // Policy Version UUID
      },
      igpovrtt: {
        type: Sequelize.STRING(100),
        // Policy Title
      },
      igpovrmt: {
        type: Sequelize.STRING(100),
        // MTA Type
      },
      igpovrsd: {
        type: Sequelize.DATE,
        // Policy Version Start Date
      },
      igpovred: {
        type: Sequelize.DATE,
        // Policy Version End Date
      },
      igpovric: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
        // Is Current? (true, false)
      },
      igpovrir: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
        // Is Recurring? (true, false)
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
          fields: ["igpluuid", "igpovruid"],
        },
      ],
    }
  );

  return igpolver;
};
