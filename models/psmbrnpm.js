// Member Notification Permission

module.exports = (sequelize, Sequelize) => {
  const psmbrnpm = sequelize.define(
    "psmbrnpm",
    {
      psmbruid: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Member UID
      },
      psnpmmkt: {
        type: Sequelize.STRING(1),
        defaultValue: "N"
        // Marketing Permission
      },
      psnpmgen: {
        type: Sequelize.STRING(255),
        defaultValue: "N"
        // General Permission
      },
      psnpmnew: {
        type: Sequelize.STRING(255),
        defaultValue: "N"
        // News Permission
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

  return psmbrnpm;
};
