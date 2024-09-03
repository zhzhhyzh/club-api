// Member Permission

module.exports = (sequelize, Sequelize) => {
  const psmbrpem = sequelize.define(
    "psmbrpem",
    {
      psmbruid: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Member UID
      },
      pspemnot: {
        type: Sequelize.STRING(1),
        defaultValue: "N"
        // Notification Permission (YESORNO)
      },
      pspemloc: {
        type: Sequelize.STRING(255),
        defaultValue: "N"
        // Location Permission (YESORNO)
      }
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["psmbruid"],
        },
      ],
    }
  );

  return psmbrpem;
};
