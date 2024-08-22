// Member Appointment

module.exports = (sequelize, Sequelize) => {
  const psmbrapp = sequelize.define(
    "psmbrapp",
    {
      psmbruid: {
        type: Sequelize.STRING(255),
        allowNull: false
        // Member ID
      },
      psappref: {
        type: Sequelize.STRING(255),
        allowNull: false,
        // Appointment Reference
      },
      pstrcref: {
        type: Sequelize.STRING(10),
        allowNull: false,
        // Appointment Class - pstrcpar
      },
      psappsts: {
        type: Sequelize.STRING(10),
        defaultValue: "B"
        // Appointment Status (APPMSTS: B - Booked, J - Joined, C - Cancelled, R - Rejected, A - Absent)
      }
    },
    { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ["psmbruid", "psappref"],
        },
      ],
    }
  );

  return psmbrapp;
};
