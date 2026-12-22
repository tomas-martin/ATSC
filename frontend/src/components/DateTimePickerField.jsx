import { useState } from "react";
import {
  Box,
  Button,
  IconButton,
  Popover,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Calendar, ChevronLeft, ChevronRight, Clock } from "lucide-react";

const MONTHS_ES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];
const WEEKDAYS = ["lu", "ma", "mi", "ju", "vi", "sá", "do"];

function parseValue(val) {
  const s = String(val || "").trim();
  if (!s || s.startsWith("0000")) {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate(), hour: 21, minute: 0 };
  }
  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
  if (isoMatch) {
    return {
      year: Number(isoMatch[1]),
      month: Number(isoMatch[2]) - 1,
      day: Number(isoMatch[3]),
      hour: isoMatch[4] !== undefined ? Number(isoMatch[4]) : 21,
      minute: isoMatch[5] !== undefined ? Number(isoMatch[5]) : 0,
    };
  }
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) {
    return {
      year: d.getFullYear(),
      month: d.getMonth(),
      day: d.getDate(),
      hour: d.getHours(),
      minute: d.getMinutes(),
    };
  }
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate(), hour: 21, minute: 0 };
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

export const DateTimePickerField = ({ value, onChange, disabled = false, dateOnly = false, fullWidth = false }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const parsed = parseValue(value);
  const [viewYear, setViewYear] = useState(parsed.year);
  const [viewMonth, setViewMonth] = useState(parsed.month);
  const [selDate, setSelDate] = useState({
    year: parsed.year,
    month: parsed.month,
    day: parsed.day,
  });
  const [hour, setHour] = useState(pad2(parsed.hour));
  const [minute, setMinute] = useState(pad2(parsed.minute));

  const handleOpen = (e) => {
    if (disabled) return;
    const p = parseValue(value);
    setViewYear(p.year);
    setViewMonth(p.month);
    setSelDate({ year: p.year, month: p.month, day: p.day });
    setHour(pad2(p.hour));
    setMinute(pad2(p.minute));
    setAnchorEl(e.currentTarget);
  };

  const handleClose = () => setAnchorEl(null);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
  const startOffset = (firstDayOfMonth.getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

  const cells = [];
  for (let i = startOffset - 1; i >= 0; i--) {
    cells.push({ day: prevMonthDays - i, current: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, current: true });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ day: cells.length - startOffset - daysInMonth + 1, current: false });
  }

  const handleConfirm = () => {
    const h = Math.min(23, Math.max(0, parseInt(hour || "0", 10) || 0));
    const m = Math.min(59, Math.max(0, parseInt(minute || "0", 10) || 0));
    const nextVal = dateOnly
      ? `${selDate.year}-${pad2(selDate.month + 1)}-${pad2(selDate.day)}`
      : `${selDate.year}-${pad2(selDate.month + 1)}-${pad2(selDate.day)} ${pad2(h)}:${pad2(m)}`;
    onChange(nextVal);
    handleClose();
  };

  const hasValue = Boolean(value && !String(value).startsWith("0000"));
  const displayStr = hasValue
    ? dateOnly
      ? `${pad2(parsed.day)}/${pad2(parsed.month + 1)}/${parsed.year}`
      : `${pad2(parsed.day)}/${pad2(parsed.month + 1)}/${parsed.year} ${pad2(parsed.hour)}:${pad2(parsed.minute)}`
    : "Seleccionar fecha";

  return (
    <>
      <Button
        variant="outlined"
        size="small"
        disabled={disabled}
        onClick={handleOpen}
        endIcon={<Calendar size={15} />}
        sx={{
          justifyContent: "space-between",
          textTransform: "none",
          fontWeight: 600,
          fontSize: "0.8rem",
          px: 1.25,
          py: 0.5,
          minWidth: 165,
          width: fullWidth ? "100%" : undefined,
          height: fullWidth ? 40 : undefined,
          borderColor: "divider",
          color: "text.primary",
          bgcolor: "background.paper",
          "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" },
        }}
      >
        {displayStr}
      </Button>

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        slotProps={{
          paper: {
            sx: {
              p: 2,
              width: 280,
              borderRadius: 2.5,
              border: "1px solid",
              borderColor: "divider",
              boxShadow: 8,
            },
          },
        }}
      >
        <Stack spacing={1.5}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <IconButton size="small" onClick={prevMonth}>
              <ChevronLeft size={16} />
            </IconButton>
            <Typography variant="subtitle2" fontWeight={700}>
              {MONTHS_ES[viewMonth]} {viewYear}
            </Typography>
            <IconButton size="small" onClick={nextMonth}>
              <ChevronRight size={16} />
            </IconButton>
          </Stack>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: 0.5,
              textAlign: "center",
            }}
          >
            {WEEKDAYS.map((w) => (
              <Typography key={w} variant="caption" color="text.secondary" fontWeight={600}>
                {w}
              </Typography>
            ))}
            {cells.map((c, idx) => {
              const isSelected =
                c.current &&
                selDate.year === viewYear &&
                selDate.month === viewMonth &&
                selDate.day === c.day;
              return (
                <Box
                  key={idx}
                  onClick={() => {
                    if (!c.current) return;
                    const nextSel = { year: viewYear, month: viewMonth, day: c.day };
                    setSelDate(nextSel);
                    if (dateOnly) {
                      onChange(`${nextSel.year}-${pad2(nextSel.month + 1)}-${pad2(nextSel.day)}`);
                      handleClose();
                    }
                  }}
                  sx={{
                    height: 32,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 1.5,
                    fontSize: "0.8rem",
                    fontWeight: isSelected ? 800 : 500,
                    cursor: c.current ? "pointer" : "default",
                    color: !c.current
                      ? "text.disabled"
                      : isSelected
                      ? "primary.contrastText"
                      : "text.primary",
                    bgcolor: isSelected ? "primary.main" : "transparent",
                    "&:hover": c.current && !isSelected ? { bgcolor: "action.hover" } : undefined,
                  }}
                >
                  {c.day}
                </Box>
              );
            })}
          </Box>

          {!dateOnly && (
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            justifyContent="space-between"
            sx={{ pt: 1, borderTop: "1px solid", borderColor: "divider" }}
          >
            <Stack direction="row" spacing={0.5} alignItems="center">
              <Clock size={15} />
              <TextField
                size="small"
                value={hour}
                onChange={(e) => setHour(e.target.value.replace(/\D/g, "").slice(0, 2))}
                inputProps={{
                  inputMode: "numeric",
                  style: { width: 26, textAlign: "center", padding: "3px 4px", fontSize: "0.85rem", fontWeight: 700 },
                }}
              />
              <Typography fontWeight={700}>:</Typography>
              <TextField
                size="small"
                value={minute}
                onChange={(e) => setMinute(e.target.value.replace(/\D/g, "").slice(0, 2))}
                inputProps={{
                  inputMode: "numeric",
                  style: { width: 26, textAlign: "center", padding: "3px 4px", fontSize: "0.85rem", fontWeight: 700 },
                }}
              />
            </Stack>
            <Button size="small" variant="contained" onClick={handleConfirm}>
              Aplicar
            </Button>
          </Stack>
          )}
        </Stack>
      </Popover>
    </>
  );
};
