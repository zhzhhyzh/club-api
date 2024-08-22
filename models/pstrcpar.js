// Training Course Parameter

module.exports = (sequelize, Sequelize) => {
  const pstrcpar = sequelize.define("pstrcpar", {
    pstrcref: {
      type: Sequelize.STRING(255),
      allowNull: false,
      // Training Reference
    },
    pstrccde: {
      type: Sequelize.STRING(10),
      allowNull: false
      // Course Code (TRNCDE: SAFETY - Safety Class)
    },
    pstrcdat: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Training Date
    },
    pstrcven: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Training Course Venue (TRNVEN: SR - Shooting Range, BR - Ballroom) or Facility?
    },
    pstrcins: {
      type: Sequelize.STRING(255),
      allowNull: false
      // Training Course Instructor
    },
    pstrcfrt: {
      type: Sequelize.INTEGER,
      allowNull: false
      // Course From Time (1000, 1015, 1030 etc)
    },
    pstrctot: {
      type: Sequelize.INTEGER,
      allowNull: false
      // Course To Time (1000, 1015, 1030 etc)
    },
    pstrccap: {
      type: Sequelize.INTEGER,
      defaultValue: 0
      // Course Capacity (maximum participant exclude instructor)
    },
    pstrcsts: {
      type: Sequelize.STRING(10),
      defaultValue: "A"
      // Course Status (TRCSTS: A - Active, R - Rescheduled, C - Cancelled, E - Ended)
    },
    pstrcstd: {
      type: Sequelize.DATE,
      defaultValue: new Date()
      // Course Status Date
    }
  }, { freezeTableName: true },
    {
      indexes: [
        {
          unique: true,
          fields: ['pstrcref', 'pstrccde']
        }
      ]
    });

  return pstrcpar;
};