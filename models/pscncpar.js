// Country code Parameter

module.exports = (sequelize, Sequelize) => {
  const pscncpar = sequelize.define("pscncpar", {
    pscnccde: {
      type: Sequelize.STRING(10),
      allowNull: false,
      unique: 'unique_key'
      // Country Code
    },
    pscncnme: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Country Name
    },
    pscncflg: {
      type: Sequelize.STRING,
      allowNull: false
      // Country  flag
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
      indexes: [
        {
          unique: true,
          fields: [
            'pschncde'
          ]
        }
      ]
    });

  return pscncpar;
};
