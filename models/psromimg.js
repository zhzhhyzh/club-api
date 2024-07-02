// Room Image Parameter

module.exports = (sequelize, Sequelize) => {
  const psromimg = sequelize.define("psromimg", {
    psromcde: {
      type: Sequelize.STRING(10),
      allowNull: false,
      // Room Code
    },
    psimgsqn: {
      type: Sequelize.INTEGER,
      allowNull: false,
      // Image Sequence Number
    },
    psimgnme: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Image Name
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
          fields: ['psromcde', 'psimgnme']
        }
      ]
    });

  return psromimg;
};