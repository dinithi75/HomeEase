import React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import CardActionArea from '@mui/material/CardActionArea';
import CardActions from '@mui/material/CardActions';
import './ServiceCard.css';
import { useNavigate } from "react-router-dom";

const ServiceCard = ({ _id, name, description, price, image, hasWorkers }) => {
  const navigate = useNavigate();

  const handleScheduleClick = () => {
    navigate(`/ScheduleForm?service=${encodeURIComponent(_id)}`);
  };

  return (
    <Card className="service-card">
      {hasWorkers ? (
        <CardActionArea onClick={handleScheduleClick}>
          <CardMedia
            component="img"
            height="200"
            image={`http://localhost:5000${image}`}
            alt={name}
          />
          <CardContent>
            <Typography gutterBottom variant="h5" component="div" className="service-name">
              {name}
            </Typography>
            <Typography variant="body2" color="text.secondary" className="service-description">
              {description}
            </Typography>
            <Typography variant="h6" component="div" className="service-price">
              Price: Rs. {price}/=
            </Typography>
          </CardContent>
        </CardActionArea>
      ) : (
        <>
          <CardMedia
            component="img"
            height="200"
            image={`http://localhost:5000${image}`}
            alt={name}
          />
          <CardContent>
            <Typography gutterBottom variant="h5" component="div" className="service-name">
              {name}
            </Typography>
            <Typography variant="body2" color="text.secondary" className="service-description">
              {description}
            </Typography>
            <Typography variant="h6" component="div" className="service-price">
              Price: Rs. {price}/=
            </Typography>
          </CardContent>
        </>
      )}
      <CardActions sx={{ justifyContent: "center" }}>
        {hasWorkers ? (
          <Button
            size="small"
            variant="contained"
            className="schedule-button"
            onClick={handleScheduleClick}
          >
            Schedule Now!
          </Button>
        ) : (
          <Typography variant="body2" className="coming-soon">
            Coming Soon
          </Typography>
        )}
      </CardActions>
    </Card>
  );
};

export default ServiceCard;