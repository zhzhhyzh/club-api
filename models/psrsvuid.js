module.exports = (sequelize, Sequelize) => {
  const psrsvuid = sequelize.define(
    "psrsvuid",
    {
      pstiecde: {
        type: Sequelize.STRING(25),
        allowNull: false,
        // Tier Code
      },
      // psuidcat: {
      //   type: Sequelize.STRING(10),
      //   allowNull: false,
      //   // Reserve ID Category (UIDCAT)
      // },
      psuidnum: {
        type: Sequelize.INTEGER,
        allowNull: false,
        // UID Number
      },
      psuidusg: {
        type: Sequelize.STRING(1),
        allowNull: false,
        // UID Used (YESORNO)
      },
      psuidrsv: {
        type: Sequelize.STRING(1),
        allowNull: false,
        // UID Reserved (YESORNO)
      },
      crtuser: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      mntuser: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["pstiecde","psuidnum"],
        },
      ],
    }
  );

  return psrsvuid;
};
