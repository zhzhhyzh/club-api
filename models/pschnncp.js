// Notification Category Group

module.exports = (sequelize, Sequelize) => {
  const pschnncp = sequelize.define("pschnncp", {
    pschncde: {
      type: Sequelize.STRING(10),
      allowNull: false,
      unique: 'unique_key'
      // Channel Code
    },
    psncpcde: {
      type: Sequelize.STRING(10),
      allowNull: false,
      unique: 'unique_key'
      // NOtification Category Group (NOTCATG)
    },
    crtuser: {
      type: Sequelize.STRING(255)
      // Creation User
    },
    mntuser: {
      type: Sequelize.STRING(255)
      // Maintenance User
    }
  }, { freezeTableName: true },
    {
      uniqueKeys: {
        unique_key: {
          fields: [
            'pschncde',
            'psncpcde'
          ]
        }
      },
      indexes: [
        {
          unique: true,
          fields: [
            'pschncde',
            'psncpcde'
          ]
        }
      ]
    });

  return pschnncp;
};
