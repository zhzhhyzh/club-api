// Room Join Parameter

module.exports = (sequelize, Sequelize) => {
  const psromjnp = sequelize.define("psromjnp", {
    psromcde: {
      type: Sequelize.STRING(10),
      allowNull: false,
      // Room Code
    },
    psromjcd: {
      type: Sequelize.STRING(10),
      allowNull: false,
      // Joinable Room Code
    },
    psromsts: {
      type: Sequelize.STRING(1),
      defaultValue: "Y"
      // Joinable Status (YESORNO: Y - Yes, N - No)
    },
    crtuser: {
      type: Sequelize.STRING(255)
      // Creation User
    },
    mntuser: {
      type: Sequelize.STRING(255)
      // Last Maint User
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['psromcde', 'psromjcd']
        }
      ]
    });

  return psromjnp;
};