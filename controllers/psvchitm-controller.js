// Import
const db = require("../models");
const _ = require("lodash");

// Table File
const psvchitm = db.psvchitm;
const psvchpar = db.psvchpar;
const mcmercat = db.mcmercat;

// Common Function
const Op = db.Sequelize.Op;
const returnError = require('../common/error');
const returnSuccess = require('../common/success');
const returnSuccessMessage = require('../common/successMessage');
const common = require('../common/common');

// Input Validation
const validatePsvchitmInput = require('../validation/psvchitm-validation');

exports.list = async (req, res) => {
    let limit = 10;
    if (req.query.limit) limit = req.query.limit;

    let from = 0;
    if (!req.query.page) from = 0;
    else from = parseInt(req.query.page) * parseInt(limit);

    let option = {};
    if (req.query.search && !_.isEmpty(req.query.search)) {
        option = {
            [Op.or]: [
                { psvchcde: { [Op.eq]: req.query.search } },
                { psvchcde: { [Op.like]: '%' + req.query.search + '%' } },
                { pscatidn: { [Op.eq]: req.query.search } },
                { pscatidn: { [Op.like]: '%' + req.query.search + '%' } }
            ]
        }
    }

    if (!_.isEmpty(req.query.psitmsts)) {
        option.psitmsts = req.query.psitmsts;
    }


    if (_.isEmpty(req.query.psvchcde) || req.query.psvchcde == "") {
        return returnError(req, 500, "RECORDIDISREQUIRED", res)
    }

    const { count, rows } = await psvchitm.findAndCountAll({
        limit: parseInt(limit),
        offset: from,
        where: option,
        order: [['id', 'ASC']],
        raw: true,
        attributes: ['id', 'psvchcde', 'pscatidn', 'psitmsts']
    });

    let newRows = [];
    for (var i = 0; i < rows.length; i++) {
        let obj = rows[i];
        if (!_.isEmpty(obj.psitmsts)) {
            let gencode = await common.retrieveSpecificGenCodes(req, 'YESORNO', obj.psitmsts);
            obj.psitmstsdsc = gencode.prgedesc ? gencode.prgedesc : '';
        }
        if (!_.isEmpty(obj.psvchcde)) {
            let vch = await psvchpar.findOne({ where: { psvchcde: obj.psvchcde }, raw: true, attributes: ['psvchdsc'] })
            if (vch) {
                obj.psvchdsc = vch.psvchdsc ? vch.psvchdsc : '';
            }
        }
        if (!_.isEmpty(obj.pscatidn)) {
            let item = await mcmercat.findOne({ where: { pscatidn: obj.pscatidn }, raw: true, attributes: ['pscatnme'] })
            if (item) {
                obj.pscatnme = item.pscatnme ? item.pscatnme : '';
            }
        }

        newRows.push(obj);
    }

    if (count > 0) return returnSuccess(200, { total: count, data: newRows, extra: { file: 'psvchitm', key: ['psvchcde', 'pscatidn'] } }, res);
    else return returnSuccess(200, { total: 0, data: [] }, res);
}

exports.link_item = (req, res) => {

    //Validation
    const { errors, isValid } = validatePsvchitmInput(req.body, 'A');
    if (!isValid) return returnError(req, 400, errors, res);

    psvchitm.findOne({
        where: {
            psvchcde: req.body.psvchcde,
            pscatidn: req.body.pscatidn
        }, raw: true
    }).then(async data => {
        if (data) return returnError(req, 400, { pscatidn: "RECORDEXISTS" }, res);

        // Validate Code
        let ddlErrors = {}
        let sts = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psitmsts);
        if (!sts || _.isEmpty(sts.prgedesc)) ddlErrors.psitmsts = "INVALIDDATAVALUE"
        let vch = await psvchpar.findOne({ where: { psvchcde: req.body.psvchcde }, raw: true, attributes: ['psvchcde'] });
        if (!vch) ddlErrors.psvchcde = "INVALIDDATAVALUE"
        let cat = await mcmercat.findOne({ where: { pscatidn: req.body.pscatidn }, raw: true, attributes: ['pscatidn'] });
        if (!cat) ddlErrors.pscatidn = "INVALIDDATAVALUE"
        if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res)

        const new_item = {
            psvchcde: req.body.psvchcde,
            pscatidn: req.body.pscatidn,
            psitmsts: req.body.psitmsts,
            crtuser: req.user.psusrunm,
            mntuser: req.user.psusrunm,
        }

        psvchitm.create(new_item).then(data => {
            let created = data.get({ plain: true });
            common.writeMntLog('psvchitm', null, null, created.id, 'A', req.user.psusrunm);
            return returnSuccessMessage(req, 200, "RECORDCREATED", res);
        }).catch(err => {
            console.log(err);
            return returnError(req, 500, "UNEXPECTEDERROR", res);
        });
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}

exports.update = async (req, res) => {
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    // //Validation
    const { errors, isValid } = validatePsvchitmInput(req.body, 'C');
    if (!isValid) return returnError(req, 400, errors, res);

    await psvchitm.findOne({
        where: {
            id: req.body.id
        }
        , raw: true, attributes: { exclude: ['mntuser', 'updatedAt', 'createdAt'] }
    }).then(async itm => {
        if (itm) {
            // Validate Code
            let ddlErrors = {}
            let sts = await common.retrieveSpecificGenCodes(req, 'YESORNO', req.body.psitmsts);
            if (!sts || _.isEmpty(sts.prgedesc)) ddlErrors.psitmsts = "INVALIDDATAVALUE"
            if (!_.isEmpty(ddlErrors)) return returnError(req, 400, ddlErrors, res)

            const new_item = {
                psitmsts: req.body.psitmsts,
                mntuser: req.user.psusrunm
            }

            psvchitm.update(new_item,
                {
                    where: {
                        id: itm.id
                    }, returning: true, plain: true
                }).then(async () => {
                    common.writeMntLog('psvchitm', itm, await psvchitm.findByPk(itm.id, { raw: true }), itm.id, 'C', req.user.psusrunm);
                    return returnSuccessMessage(req, 200, "RECORDUPDATED", res);
                }).catch(err => {
                    console.log(err);
                    return returnError(req, 500, "UNEXPECTEDERROR", res);
                });
        } else return returnError(req, 500, "NORECORDFOUND", res);
    });
}

exports.unlink_item = (req, res) => {
    if (!req.body.id) return returnError(req, 500, "RECORDIDISREQUIRED", res);

    psvchitm.findOne({
        where: {
            id: req.body.id
        }
        , raw: true
    }).then(itm => {
        if (itm) {
            psvchitm.destroy({
                where: { id: itm.id }
            }).then(() => {
                common.writeMntLog('psvchitm', null, null, itm.id, 'D', req.user.psusrunm);
                return returnSuccessMessage(req, 200, "RECORDDELETED", res);
            }).catch(err => {
                console.log(err);
                return returnError(req, 500, "UNEXPECTEDERROR", res);
            });
        } else return returnError(req, 500, "NORECORDFOUND", res);
    }).catch(err => {
        console.log(err);
        return returnError(req, 500, "UNEXPECTEDERROR", res);
    });
}