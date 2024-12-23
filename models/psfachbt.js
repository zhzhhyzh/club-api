// Facility Heartbeat

module.exports = (sequelize, Sequelize) => {
  const psfachbt = sequelize.define(
    "psfachbt",
    {
      psfaccde: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Facility Code
      },
      pshbtdat: {
        type: Sequelize.DATE,
        defaultValue: new Date()
        // Heartbeat Date
      }
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["psfaccde"],
        },
      ],
    }
  );

  return psfachbt;
};
