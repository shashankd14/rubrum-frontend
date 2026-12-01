import React, { useEffect, useState, useRef } from "react";
import { connect } from "react-redux";
import { Button, Card, Divider, Table, message } from "antd";
import moment from "moment";
import SearchBox from "../../../components/SearchBox";

import IntlMessages from "../../../util/IntlMessages";
import {
  fetchInwardListOldAPI,
  resetInwardForm,
  deleteInwardEntryById,
  resetDeleteInward,
  fetchPartyListById,
} from "../../../appRedux/actions";
import { sidebarMenuItems } from "../../../constants";
import useDebounce from "../../../components/useDebounce";

const inwardMenuConstants = {
  view: "View",
  addInward: "Add Inward",
  export: "Export",
  edit: "Edit",
  delete: "Delete",
};
const List = (props) => {
  const [sortedInfo, setSortedInfo] = useState({
    order: "descend",
    columnKey: "fThickness",
  });
  const [filteredInfo, setFilteredInfo] = useState(null);
  const [selectedPartyId, setSelectedPartyId] = useState(null);
  const [searchValue, setSearchValue] = useState("");

  const [pageNo, setPageNo] = React.useState(1);
  const pageSize = 15;
  const [totalPageItems, setTotalItems] = React.useState(0);
  const [menuInwardLabelList, setMenuInwardLabelList] = useState([]);

  const { totalItems } = props.inward;
  const debouncedSearchValue = useDebounce(searchValue, 500);
  const lastSearchRef = useRef("");

  const columns = [
    {
      title: "Coil Number",
      dataIndex: "coilNumber",
      key: "coilNumber",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "coilNumber" && sortedInfo.order,
    },
    {
      title: "Party Name",
      dataIndex: "partyName",
      key: "partyName",
      filteredValue: filteredInfo ? filteredInfo["partyName"] : null,
      onFilter: (value, record) => record.partyId == value,
      filterDropdown: ({ setSelectedKeys, confirm, clearFilters }) => (
        <div style={{ padding: 8, minWidth: 120 }}>
          {props?.party?.partyList?.map((party) => (
            <div
              key={party.nPartyId}
              style={{
                padding: "6px 10px",
                cursor: "pointer",
                borderRadius: 4,
                background:
                  selectedPartyId === party.nPartyId
                    ? "rgba(24,144,255,0.1)"
                    : "transparent",
                marginBottom: 4,
                transition: "background 0.2s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background =
                  selectedPartyId == party.nPartyId
                    ? "rgba(24,144,255,0.15)"
                    : "rgba(0,0,0,0.04)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background =
                  selectedPartyId == party.nPartyId
                    ? "rgba(24,144,255,0.1)"
                    : "transparent")
              }
              onClick={() => {
                setSelectedPartyId(party.nPartyId);
                setSelectedKeys([party.nPartyId]);
                confirm();
              }}
            >
              {party.partyName}
            </div>
          ))}
          <div style={{ marginTop: 8, textAlign: "right" }}>
            <Button
              style={{ width: "100%" }}
              size="small"
              onClick={() => {
                setSelectedPartyId(null);
                clearFilters();
                confirm();
              }}
            >
              Reset
            </Button>
          </div>
        </div>
      ),
    },
    {
      title: "Inward Date",
      dataIndex: "dReceivedDate",
      render(value) {
        return moment(value).format("Do MMM YYYY");
      },
      key: "dReceivedDate",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "dReceivedDate" && sortedInfo.order,
    },
    {
      title: "Material",
      dataIndex: "materialDesc",
      key: "materialDesc",
    },
    {
      title: "Status",
      dataIndex: "inwardStatus",
      key: "inwardStatus",
      filters: [],
      sorter: false,
    },
    {
      title: "Thickness",
      dataIndex: "fThickness",
      key: "fThickness",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "fThickness" && sortedInfo.order,
    },
    {
      title: "Width",
      dataIndex: "fWidth",
      key: "fWidth",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "fWidth" && sortedInfo.order,
    },
    {
      title: "Weight",
      dataIndex: "fQuantity",
      key: "netWeight",
      filters: [],
      sorter: true,
      sortOrder: sortedInfo.columnKey === "netWeight" && sortedInfo.order,
    },
    {
      title: "Action",
      dataIndex: "",
      key: "x",
      render: (text, record, index) => (
        <span>
          {menuInwardLabelList.length > 0 &&
            menuInwardLabelList.includes(inwardMenuConstants.view) && (
              <>
                <span
                  className="gx-link"
                  onClick={() => props.history.push(`${record.coilNumber}`)}
                >
                  View
                </span>
                <Divider type="vertical" />
              </>
            )}
          {menuInwardLabelList.length > 0 &&
            menuInwardLabelList.includes(inwardMenuConstants.edit) && (
              <>
                <span
                  className="gx-link"
                  onClick={(e) => onEdit(record, index, e)}
                >
                  Edit
                </span>
                <Divider type="vertical" />
              </>
            )}
          {menuInwardLabelList.length > 0 &&
            menuInwardLabelList.includes(inwardMenuConstants.delete) && (
              <span
                className="gx-link"
                onClick={(e) => onDelete(record, index, e)}
              >
                Delete
              </span>
            )}
        </span>
      ),
    },
  ];

  const onDelete = (record, key, e) => {
    let id = [];
    id.push(record.inwardEntryId);
    e.preventDefault();
    props.deleteInwardEntryById(id);
  };

  const onEdit = (record, key, e) => {
    props.resetInwardForm();
    props.fetchPartyListById(record.inwardEntryId);
    setTimeout(() => {
      props.history.push(`create/${record.inwardEntryId}`);
    }, 2000);
  };

  useEffect(() => {
    if (props.inward.deleteSuccess) {
      message.success("Successfully deleted the coil", 2).then(() => {
        props.resetDeleteInward();
      });
    }
  }, [props.inward.deleteSuccess]);

  useEffect(() => {
    if (props.inward.deleteFail) {
      message.success("Unable to delete the coil", 2).then(() => {
        props.resetDeleteInward();
      });
    }
  }, [props.inward.deleteFail]);

  useEffect(() => {
    if (totalItems) {
      setTotalItems(totalItems);
    }
  }, [totalItems]);

  useEffect(() => {
    if (debouncedSearchValue === lastSearchRef.current) return;
    lastSearchRef.current = debouncedSearchValue;

    setPageNo(1);
    props.fetchInwardListOldAPI(
      1,
      15,
      debouncedSearchValue,
      selectedPartyId,
      sortedInfo.columnKey,
      sortedInfo.order === "descend" ? "DESC" : "ASC",
    );
  }, [debouncedSearchValue]);

  const handleChange = (pagination, filters, sorter) => {
    setPageNo(pagination.current || 1);
    setSortedInfo(sorter);
    setFilteredInfo(filters);

    props.fetchInwardListOldAPI(
      pagination.current || 1,
      pagination.pageSize,
      debouncedSearchValue,
      selectedPartyId,
      sorter.columnKey,
      sorter.order === "descend" ? "desc" : "asc",
    );
  };

  const clearFilters = () => {
    setFilteredInfo(null);
    setSelectedPartyId(null);
    props.fetchInwardListOldAPI(pageNo || 1, 15);
  };

  const exportSelectedData = () => {};

  const deleteSelectedCoils = () => {
    console.log("dfd");
  };

  useEffect(() => {
    const menus = localStorage.getItem("Menus")
      ? JSON.parse(localStorage.getItem("Menus"))
      : [];
    if (menus.length > 0) {
      const menuLabels = menus.filter(
        (menu) => menu.menuKey === sidebarMenuItems.inward,
      );
      let menuInwardLabels = [];
      if (menuLabels.length > 0) {
        menuInwardLabels = menuLabels[0]?.permission
          ? menuLabels[0]?.permission?.split(",")
          : [];
      }
      setMenuInwardLabelList(menuInwardLabels);
    }
    props.fetchInwardListOldAPI(
      pageNo,
      pageSize,
      debouncedSearchValue,
      selectedPartyId ? selectedPartyId : undefined,
      sortedInfo.columnKey,
      sortedInfo.order === "descend" ? "desc" : "asc",
    );
  }, []);

  return (
    <div>
      <h1>
        <IntlMessages id="sidebar.company.inwardList" />
      </h1>
      <Card>
        <div className="gx-flex-row gx-flex-1">
          <div className="table-operations gx-col" style={{ paddingLeft: "0" }}>
            {menuInwardLabelList.length > 0 &&
              menuInwardLabelList.includes(inwardMenuConstants.delete) && (
                <Button onClick={deleteSelectedCoils}>Delete</Button>
              )}
            {menuInwardLabelList.length > 0 &&
              menuInwardLabelList.includes(inwardMenuConstants.export) && (
                <Button onClick={exportSelectedData}>Export</Button>
              )}
            <Button onClick={clearFilters}>Clear All filters</Button>
          </div>
          <div className="gx-flex-row gx-w-50">
            {menuInwardLabelList.length > 0 &&
              menuInwardLabelList.includes(inwardMenuConstants.addInward) && (
                <Button
                  type="primary"
                  icon={() => <i className="icon icon-add" />}
                  size="default"
                  onClick={() => {
                    props.resetInwardForm();
                    props.history.push("/company/inward/create");
                  }}
                >
                  Add Inward
                </Button>
              )}
            <SearchBox
              styleName="gx-flex-1"
              placeholder="Search for coil number or party name..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
            />
          </div>
        </div>
        <Table
          loading={props.inward.loading}
          rowSelection={[]}
          className="gx-table-responsive"
          columns={columns}
          key={props.inward?.inwardList[0]?.inwardEntryId || pageNo}
          dataSource={props.inward.inwardList}
          onChange={handleChange}
          pagination={{
            pageSize: 15,
            current: pageNo,
            total: totalPageItems,
          }}
        />
      </Card>
    </div>
  );
};

const mapStateToProps = (state) => ({
  inward: state.inward,
  party: state.party,
});

export default connect(mapStateToProps, {
  fetchInwardListOldAPI,
  resetInwardForm,
  deleteInwardEntryById,
  fetchPartyListById,
  resetDeleteInward,
})(List);
