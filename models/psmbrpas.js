// Member Passes Information

module.exports = (sequelize, Sequelize) => {
  const psmbrpas = sequelize.define(
    "psmbrpas",
    {
      pspasref: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Pass Reference
      },
      pspascde: {
        type: Sequelize.STRING(10),
        allowNull: false
        // Pass Code - pspaspar
      },
      psmbruid: {
        type: Sequelize.STRING(255),
        // Applicant Member ID
      },
      pspasdat: {
        type: Sequelize.DATE,
        // Pass Date
      },
      pspassts: {
        type: Sequelize.STRING(10),
        defaultValue: "O"
        // Pass Status, PASSSTS (O - Open, C - Completed, N - No Show)
      },
      pspasstd: {
        type: Sequelize.DATE,
        defaultValue: new Date()
        // Pass Status Date
      }
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["pspasref", "pspascde", "psmbruid"],
        },
      ],
    }
  );

  return psmbrpas;
};
