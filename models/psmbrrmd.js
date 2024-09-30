// Member Reminder

module.exports = (sequelize, Sequelize) => {
  const psmbrrmd = sequelize.define(
    "psmbrrmd",
    {
      psmbruid: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Member ID
      },
      psrmdtyp: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Reminder Type
      },
      psrmdkey: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Reminder Key
      },
      psrmddat: {
        type: Sequelize.DATE,
        allowNull: false
        // Reminder Date
      },
      psrmdlnd: {
        type: Sequelize.DATE,
        // Last Reminder Date
      }
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["psmbruid", "psrmdtyp", "psrmddat"],
        },
      ],
    }
  );

  return psmbrrmd;
};
